import React from 'react';
import { SpriteKey } from '../data/molimoData';

interface SpriteProps {
  sprite: SpriteKey;
  size?: number;
  className?: string;
}

/**
 * Hand-crafted pixel-exact 16x16 SVG sprites using shapeRendering="crispEdges".
 * Palette strictly follows Molimo's Ivory, Champagne Gold, Antique Gold,
 * Bronze, Umber, Charcoal, Olive Moss, and Solar Amber. Zero laser weapons.
 */
export const PixelItemSprite: React.FC<SpriteProps> = ({
  sprite,
  size = 32,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixel-art shrink-0 ${className}`}
      aria-hidden="true"
    >
      {sprite === 'sword_aurora' && (
        <>
          {/* Futuristic-ancestral ivory blade with bronze kinetic fuller & gold crossguard */}
          <rect x="12" y="1" width="2" height="2" fill="#F4EFE4" />
          <rect x="11" y="2" width="2" height="2" fill="#F4EFE4" />
          <rect x="10" y="3" width="2" height="2" fill="#D6CCB8" />
          <rect x="9" y="4" width="2" height="2" fill="#F4EFE4" />
          <rect x="8" y="5" width="2" height="2" fill="#C98A32" />
          <rect x="7" y="6" width="2" height="2" fill="#F4EFE4" />
          <rect x="6" y="7" width="2" height="2" fill="#C98A32" />
          <rect x="5" y="8" width="2" height="2" fill="#D6CCB8" />
          {/* Bronze fuller spine */}
          <rect x="11" y="1" width="1" height="1" fill="#E8CD8A" />
          <rect x="10" y="2" width="1" height="1" fill="#7A5A32" />
          <rect x="9" y="3" width="1" height="1" fill="#7A5A32" />
          <rect x="8" y="4" width="1" height="1" fill="#E8CD8A" />
          <rect x="7" y="5" width="1" height="1" fill="#7A5A32" />
          <rect x="6" y="6" width="1" height="1" fill="#7A5A32" />
          {/* Royal wing crossguard */}
          <rect x="3" y="8" width="2" height="1" fill="#E8CD8A" />
          <rect x="4" y="9" width="3" height="1" fill="#C99E4C" />
          <rect x="6" y="10" width="2" height="2" fill="#C99E4C" />
          <rect x="5" y="10" width="1" height="1" fill="#C98A32" />
          {/* Grip & pommel */}
          <rect x="3" y="11" width="2" height="1" fill="#5E4B38" />
          <rect x="2" y="12" width="2" height="1" fill="#7A5A32" />
          <rect x="1" y="13" width="2" height="2" fill="#E8CD8A" />
          <rect x="1" y="14" width="1" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'sword_solstice' && (
        <>
          <rect x="12" y="1" width="3" height="1" fill="#E8CD8A" />
          <rect x="11" y="2" width="3" height="2" fill="#D6CCB8" />
          <rect x="10" y="3" width="3" height="2" fill="#F4EFE4" />
          <rect x="9" y="4" width="2" height="2" fill="#7A5A32" />
          <rect x="8" y="5" width="3" height="2" fill="#D6CCB8" />
          <rect x="7" y="6" width="2" height="2" fill="#C99E4C" />
          <rect x="6" y="7" width="3" height="2" fill="#D6CCB8" />
          <rect x="5" y="8" width="2" height="2" fill="#7A5A32" />
          {/* Heavy solar crossguard */}
          <rect x="3" y="8" width="1" height="2" fill="#C99E4C" />
          <rect x="4" y="9" width="3" height="2" fill="#E8CD8A" />
          <rect x="6" y="11" width="2" height="1" fill="#C99E4C" />
          <rect x="5" y="10" width="1" height="1" fill="#C98A32" />
          <rect x="3" y="11" width="2" height="2" fill="#5E4B38" />
          <rect x="1" y="13" width="2" height="2" fill="#C99E4C" />
        </>
      )}

      {sprite === 'dagger_obsidian' && (
        <>
          <rect x="11" y="3" width="2" height="2" fill="#A89B82" />
          <rect x="10" y="4" width="2" height="2" fill="#5E4B38" />
          <rect x="9" y="5" width="2" height="2" fill="#332C24" />
          <rect x="8" y="6" width="2" height="2" fill="#5E4B38" />
          <rect x="7" y="7" width="2" height="2" fill="#332C24" />
          <rect x="5" y="8" width="3" height="1" fill="#C99E4C" />
          <rect x="6" y="9" width="2" height="2" fill="#7A5A32" />
          <rect x="4" y="10" width="2" height="2" fill="#5E4B38" />
          <rect x="3" y="12" width="2" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'shield_aegis' && (
        <>
          {/* Hexagonal Ivory & Gold Ancestral Shield */}
          <rect x="5" y="1" width="6" height="1" fill="#E8CD8A" />
          <rect x="3" y="2" width="10" height="1" fill="#C99E4C" />
          <rect x="2" y="3" width="12" height="7" fill="#7A5A32" />
          <rect x="3" y="3" width="10" height="6" fill="#F4EFE4" />
          <rect x="4" y="4" width="8" height="5" fill="#D6CCB8" />
          {/* Inner bronze frame & solar core */}
          <rect x="5" y="4" width="6" height="4" fill="#26211B" />
          <rect x="6" y="5" width="4" height="3" fill="#C99E4C" />
          <rect x="7" y="5" width="2" height="2" fill="#C98A32" />
          <rect x="7" y="5" width="1" height="1" fill="#F4EFE4" />
          {/* Tapered bottom */}
          <rect x="3" y="10" width="10" height="2" fill="#C99E4C" />
          <rect x="4" y="10" width="8" height="2" fill="#F4EFE4" />
          <rect x="5" y="12" width="6" height="2" fill="#C99E4C" />
          <rect x="6" y="12" width="4" height="1" fill="#D6CCB8" />
          <rect x="7" y="14" width="2" height="1" fill="#E8CD8A" />
        </>
      )}

      {sprite === 'shield_bronze' && (
        <>
          <rect x="5" y="2" width="6" height="1" fill="#C99E4C" />
          <rect x="3" y="3" width="10" height="2" fill="#7A5A32" />
          <rect x="2" y="5" width="12" height="6" fill="#7A5A32" />
          <rect x="4" y="4" width="8" height="8" fill="#5E4B38" />
          <rect x="5" y="5" width="6" height="6" fill="#C99E4C" />
          <rect x="6" y="6" width="4" height="4" fill="#332C24" />
          <rect x="7" y="7" width="2" height="2" fill="#E8CD8A" />
          <rect x="3" y="11" width="10" height="2" fill="#7A5A32" />
          <rect x="5" y="13" width="6" height="1" fill="#5E4B38" />
        </>
      )}

      {sprite === 'crown_filigree' && (
        <>
          <rect x="7" y="2" width="2" height="2" fill="#E8CD8A" />
          <rect x="3" y="4" width="2" height="2" fill="#C99E4C" />
          <rect x="11" y="4" width="2" height="2" fill="#C99E4C" />
          <rect x="7" y="4" width="2" height="2" fill="#F4EFE4" />
          <rect x="2" y="6" width="12" height="2" fill="#C99E4C" />
          <rect x="4" y="6" width="8" height="1" fill="#E8CD8A" />
          <rect x="2" y="8" width="12" height="3" fill="#7A5A32" />
          <rect x="3" y="9" width="10" height="2" fill="#F4EFE4" />
          <rect x="7" y="9" width="2" height="2" fill="#C98A32" />
          <rect x="3" y="11" width="10" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'chest_ivory' && (
        <>
          {/* Royal shoulder pauldrons & ivory cuirass */}
          <rect x="2" y="2" width="3" height="3" fill="#C99E4C" />
          <rect x="11" y="2" width="3" height="3" fill="#C99E4C" />
          <rect x="3" y="2" width="2" height="1" fill="#E8CD8A" />
          <rect x="11" y="2" width="2" height="1" fill="#E8CD8A" />
          <rect x="4" y="3" width="8" height="3" fill="#F4EFE4" />
          <rect x="5" y="3" width="6" height="1" fill="#26211B" />
          <rect x="4" y="6" width="8" height="6" fill="#D6CCB8" />
          <rect x="5" y="6" width="6" height="5" fill="#F4EFE4" />
          {/* Gold harness & core */}
          <rect x="7" y="5" width="2" height="7" fill="#C99E4C" />
          <rect x="6" y="6" width="4" height="2" fill="#E8CD8A" />
          <rect x="7" y="6" width="2" height="2" fill="#C98A32" />
          <rect x="4" y="12" width="8" height="2" fill="#7A5A32" />
          <rect x="5" y="12" width="6" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'cloak_desert' && (
        <>
          <rect x="5" y="2" width="6" height="2" fill="#C99E4C" />
          <rect x="7" y="3" width="2" height="1" fill="#E8CD8A" />
          <rect x="4" y="4" width="8" height="3" fill="#5B6E43" />
          <rect x="3" y="7" width="10" height="4" fill="#5B6E43" />
          <rect x="5" y="5" width="6" height="6" fill="#7B9456" />
          <rect x="6" y="4" width="4" height="9" fill="#A89B82" />
          <rect x="2" y="11" width="4" height="3" fill="#5E4B38" />
          <rect x="10" y="11" width="4" height="3" fill="#5E4B38" />
          <rect x="5" y="12" width="6" height="2" fill="#D6CCB8" />
        </>
      )}

      {sprite === 'greaves_bronze' && (
        <>
          <rect x="3" y="2" width="4" height="4" fill="#C99E4C" />
          <rect x="9" y="2" width="4" height="4" fill="#C99E4C" />
          <rect x="4" y="3" width="2" height="2" fill="#E8CD8A" />
          <rect x="10" y="3" width="2" height="2" fill="#E8CD8A" />
          <rect x="3" y="6" width="4" height="5" fill="#7A5A32" />
          <rect x="9" y="6" width="4" height="5" fill="#7A5A32" />
          <rect x="4" y="7" width="2" height="3" fill="#D6CCB8" />
          <rect x="10" y="7" width="2" height="3" fill="#D6CCB8" />
          <rect x="2" y="11" width="5" height="3" fill="#5E4B38" />
          <rect x="9" y="11" width="5" height="3" fill="#5E4B38" />
          <rect x="2" y="13" width="5" height="1" fill="#C99E4C" />
          <rect x="9" y="13" width="5" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'ring_solar' && (
        <>
          <rect x="6" y="2" width="4" height="2" fill="#E8CD8A" />
          <rect x="7" y="2" width="2" height="2" fill="#C98A32" />
          <rect x="5" y="4" width="6" height="1" fill="#C99E4C" />
          <rect x="3" y="5" width="2" height="6" fill="#C99E4C" />
          <rect x="11" y="5" width="2" height="6" fill="#7A5A32" />
          <rect x="4" y="5" width="1" height="5" fill="#E8CD8A" />
          <rect x="4" y="11" width="8" height="2" fill="#7A5A32" />
          <rect x="5" y="12" width="6" height="1" fill="#C99E4C" />
        </>
      )}

      {sprite === 'amulet_goddess' && (
        <>
          <rect x="5" y="1" width="1" height="3" fill="#C99E4C" />
          <rect x="10" y="1" width="1" height="3" fill="#C99E4C" />
          <rect x="6" y="4" width="4" height="1" fill="#E8CD8A" />
          <rect x="5" y="5" width="6" height="6" fill="#C99E4C" />
          <rect x="4" y="6" width="8" height="4" fill="#7A5A32" />
          <rect x="5" y="6" width="6" height="4" fill="#F4EFE4" />
          <rect x="7" y="7" width="2" height="2" fill="#C98A32" />
          <rect x="6" y="11" width="4" height="2" fill="#E8CD8A" />
          <rect x="7" y="13" width="2" height="2" fill="#C99E4C" />
        </>
      )}

      {sprite === 'elixir_sap' && (
        <>
          {/* Gold stopper & glass flask with olive-sage botanical sap */}
          <rect x="6" y="1" width="4" height="2" fill="#C99E4C" />
          <rect x="7" y="1" width="2" height="1" fill="#E8CD8A" />
          <rect x="6" y="3" width="4" height="2" fill="#D6CCB8" />
          <rect x="4" y="5" width="8" height="2" fill="#D6CCB8" />
          <rect x="3" y="7" width="10" height="6" fill="#F4EFE4" />
          <rect x="4" y="8" width="8" height="4" fill="#5B6E43" />
          <rect x="5" y="8" width="5" height="3" fill="#7B9456" />
          <rect x="5" y="9" width="2" height="1" fill="#F4EFE4" />
          <rect x="4" y="13" width="8" height="2" fill="#C99E4C" />
        </>
      )}

      {sprite === 'amber_shard' && (
        <>
          <rect x="7" y="2" width="2" height="2" fill="#E8CD8A" />
          <rect x="6" y="4" width="4" height="2" fill="#C98A32" />
          <rect x="5" y="6" width="6" height="4" fill="#C98A32" />
          <rect x="6" y="5" width="2" height="4" fill="#F4EFE4" />
          <rect x="5" y="10" width="6" height="2" fill="#7A5A32" />
          <rect x="6" y="12" width="4" height="2" fill="#5E4B38" />
        </>
      )}

      {sprite === 'relic_light' && (
        <>
          {/* Diamond Eternal Light Relic */}
          <rect x="7" y="1" width="2" height="2" fill="#F4EFE4" />
          <rect x="5" y="3" width="6" height="2" fill="#E8CD8A" />
          <rect x="3" y="5" width="10" height="4" fill="#C99E4C" />
          <rect x="5" y="5" width="6" height="4" fill="#F4EFE4" />
          <rect x="6" y="6" width="4" height="2" fill="#C98A32" />
          <rect x="5" y="9" width="6" height="3" fill="#C99E4C" />
          <rect x="7" y="12" width="2" height="3" fill="#7A5A32" />
        </>
      )}

      {sprite === 'seal_royal' && (
        <>
          <rect x="4" y="2" width="8" height="12" fill="#7A5A32" />
          <rect x="3" y="4" width="10" height="8" fill="#C99E4C" />
          <rect x="5" y="4" width="6" height="8" fill="#26211B" />
          <rect x="6" y="5" width="4" height="6" fill="#E8CD8A" />
          <rect x="7" y="6" width="2" height="4" fill="#F4EFE4" />
          <rect x="7" y="1" width="2" height="1" fill="#E8CD8A" />
          <rect x="7" y="14" width="2" height="1" fill="#E8CD8A" />
        </>
      )}
    </svg>
  );
};

export const PixelCrestEmblem: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Royal sun-guardian diamond crest */}
    <rect x="9" y="1" width="2" height="2" fill="#E8CD8A" />
    <rect x="8" y="3" width="4" height="1" fill="#C99E4C" />
    <rect x="6" y="4" width="8" height="2" fill="#7A5A32" />
    <rect x="4" y="6" width="12" height="8" fill="#26211B" />
    <rect x="3" y="7" width="14" height="6" fill="#C99E4C" />
    <rect x="4" y="7" width="12" height="6" fill="#1A1714" />
    <rect x="6" y="6" width="8" height="8" fill="#F4EFE4" />
    <rect x="7" y="7" width="6" height="6" fill="#26211B" />
    <rect x="8" y="8" width="4" height="4" fill="#E8CD8A" />
    <rect x="9" y="9" width="2" height="2" fill="#F4EFE4" />
    <rect x="6" y="14" width="8" height="2" fill="#7A5A32" />
    <rect x="8" y="16" width="4" height="1" fill="#C99E4C" />
    <rect x="9" y="17" width="2" height="2" fill="#E8CD8A" />
    {/* Lateral crown wings */}
    <rect x="1" y="9" width="2" height="2" fill="#E8CD8A" />
    <rect x="17" y="9" width="2" height="2" fill="#E8CD8A" />
  </svg>
);

export const PixelAurumCoin: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className="pixel-art shrink-0"
    aria-hidden="true"
  >
    <rect x="4" y="1" width="4" height="1" fill="#E8CD8A" />
    <rect x="2" y="2" width="8" height="8" fill="#C99E4C" />
    <rect x="1" y="4" width="10" height="4" fill="#C99E4C" />
    <rect x="3" y="3" width="6" height="6" fill="#7A5A32" />
    <rect x="4" y="3" width="4" height="6" fill="#E8CD8A" />
    <rect x="5" y="4" width="2" height="4" fill="#F4EFE4" />
    <rect x="4" y="10" width="4" height="1" fill="#7A5A32" />
  </svg>
);

export const PixelCornerOrnament: React.FC<{
  corner: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
}> = ({ corner, size = 16 }) => {
  const transformMap = {
    tl: '',
    tr: 'scale(-1, 1)',
    bl: 'scale(1, -1)',
    br: 'scale(-1, -1)',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      className="pixel-art pointer-events-none select-none"
      style={{ transform: transformMap[corner] }}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="2" height="2" fill="#F4EFE4" />
      <rect x="2" y="0" width="4" height="1" fill="#E8CD8A" />
      <rect x="0" y="2" width="1" height="4" fill="#E8CD8A" />
      <rect x="2" y="2" width="2" height="2" fill="#C99E4C" />
      <rect x="4" y="1" width="3" height="1" fill="#7A5A32" />
      <rect x="1" y="4" width="1" height="3" fill="#7A5A32" />
    </svg>
  );
};

/**
 * Silhueta oficial de demonstração de Kim — figura encapuzada em obsidiana diante do disco solar claro,
 * fiel ao módulo HUD e DIÁLOGO da referência oficial de direção artística.
 */
export const PixelKimDemoPortrait: React.FC<{
  size?: number;
  critical?: boolean;
  className?: string;
}> = ({ size = 72, critical = false, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className={`shrink-0 ${className}`}
    aria-label="Retrato silhueta da protagonista Kim"
  >
    <defs>
      <radialGradient id="kimHalo" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor={critical ? '#A8483B' : '#EFE3C8'} stopOpacity="0.96" />
        <stop offset="72%" stopColor={critical ? '#6C2222' : '#D5C096'} stopOpacity="0.82" />
        <stop offset="100%" stopColor="#261D15" stopOpacity="0.2" />
      </radialGradient>
    </defs>

    {/* Warm obsidian-sepia chamber backdrop */}
    <rect x="0" y="0" width="64" height="64" fill="#120F0C" />

    {/* Circular solar halo disc behind Kim */}
    <circle cx="32" cy="30" r="24" fill="url(#kimHalo)" />
    <circle cx="32" cy="30" r="26" fill="none" stroke={critical ? '#9E3838' : '#C8A25A'} strokeWidth="0.9" strokeOpacity="0.55" />

    {/* Subtle ancient stone fracture lines across halo */}
    <path d="M46 18 L52 24 L49 32 L54 40" stroke="#7A5E3B" strokeWidth="0.7" fill="none" opacity="0.5" />
    <path d="M12 22 L17 29 L14 38" stroke="#7A5E3B" strokeWidth="0.7" fill="none" opacity="0.45" />

    {/* Cloaked hooded silhouette of Kim */}
    <path
      d="M14 64 L18 42 L24 34 L25 22 C25 14, 29 10, 33 10 C37 10, 41 14, 41 23 L41 34 L48 44 L51 64 Z"
      fill="#0D0B09"
    />
    {/* Hood fold & royal collar highlight */}
    <path d="M27 16 C30 14, 35 14, 38 17 L36 31 L29 31 Z" fill="#18130F" />
    <path d="M25 36 L33 44 L40 36" fill="none" stroke={critical ? '#C76D5C' : '#C8A25A'} strokeWidth="1.2" strokeOpacity="0.85" />
    <path d="M33 44 L33 56" stroke="#C8A25A" strokeWidth="1" strokeOpacity="0.7" />
    <circle cx="33" cy="48" r="1.4" fill={critical ? '#C76D5C' : '#E6D3A3'} />
  </svg>
);

/**
 * Silhueta de corpo inteiro da Guardiã diante do halo solar (usada no painel EQUIPAMENTO da referência).
 */
export const PixelGuardianFullSilhouette: React.FC<{
  width?: number;
  height?: number;
  className?: string;
}> = ({ width = 160, height = 220, className = '' }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 120 165"
    className={`shrink-0 ${className}`}
    aria-label="Silhueta da Guardiã"
  >
    <defs>
      <radialGradient id="guardHalo" cx="50%" cy="22%" r="32%">
        <stop offset="0%" stopColor="#EFE3C8" stopOpacity="0.24" />
        <stop offset="65%" stopColor="#C8A25A" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#0D0B09" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Solar halo ring behind head */}
    <circle cx="60" cy="32" r="24" fill="url(#guardHalo)" />
    <circle cx="60" cy="32" r="22" fill="none" stroke="#C8A25A" strokeWidth="0.9" strokeOpacity="0.48" />
    <line x1="60" y1="6" x2="60" y2="156" stroke="#7A5E3B" strokeWidth="0.6" strokeOpacity="0.35" />

    {/* Guardian spear / blade silhouette */}
    <path d="M22 128 L42 94 L46 96 L26 131 Z" fill="#8C7452" opacity="0.85" />

    {/* Tall hooded cloak silhouette */}
    <path
      d="M52 24 C54 16, 66 16, 68 24 L70 39 L84 52 L89 96 L79 116 L76 146 L68 148 L64 114 L57 114 L52 148 L44 146 L42 115 L33 96 L38 52 L50 39 Z"
      fill="#3B2F23"
    />
    {/* Inner darker shadow mantle */}
    <path
      d="M54 25 L66 25 L67 42 L76 54 L78 96 L69 112 L51 112 L43 96 L45 54 L53 42 Z"
      fill="#261E16"
    />
    {/* Subtle antique gold collar & belt */}
    <path d="M51 44 L60 51 L69 44" fill="none" stroke="#C8A25A" strokeWidth="1.2" opacity="0.8" />
    <line x1="48" y1="84" x2="72" y2="84" stroke="#C8A25A" strokeWidth="1.1" opacity="0.65" />
    <polygon points="60,80 64,84 60,88 56,84" fill="#E6D3A3" opacity="0.8" />
  </svg>
);

export type StatusIconKind = 'heart' | 'stamina' | 'crest' | 'focus' | 'skull' | 'warning';

export const PixelStatusIcon: React.FC<{
  kind: StatusIconKind;
  size?: number;
  className?: string;
}> = ({ kind, size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    className={`shrink-0 ${className}`}
    fill="currentColor"
    aria-hidden="true"
  >
    {kind === 'heart' && (
      <path d="M10 17.2 L3.4 10.7 C1.8 9.1 1.8 6.4 3.5 4.8 C5.1 3.3 7.6 3.5 9.1 5.1 L10 6.1 L10.9 5.1 C12.4 3.5 14.9 3.3 16.5 4.8 C18.2 6.4 18.2 9.1 16.6 10.7 Z" />
    )}
    {kind === 'stamina' && (
      <path d="M11.6 1.8 L4.4 11 H9.5 L8.2 18.2 L15.6 9 H10.5 Z" />
    )}
    {kind === 'crest' && (
      <>
        <polygon points="10,2 17,10 10,18 3,10" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <polygon points="10,6 13.5,10 10,14 6.5,10" />
      </>
    )}
    {kind === 'focus' && (
      <>
        <circle cx="10" cy="10" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <line x1="10" y1="1.5" x2="10" y2="5" stroke="currentColor" strokeWidth="1.6" />
        <line x1="10" y1="15" x2="10" y2="18.5" stroke="currentColor" strokeWidth="1.6" />
        <line x1="1.5" y1="10" x2="5" y2="10" stroke="currentColor" strokeWidth="1.6" />
        <line x1="15" y1="10" x2="18.5" y2="10" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="10" cy="10" r="2.2" />
      </>
    )}
    {kind === 'skull' && (
      <path d="M10 2.5 C5.8 2.5 3.5 5.4 3.5 9 C3.5 11.2 4.6 13 6.2 14 V16.8 H13.8 V14 C15.4 13 16.5 11.2 16.5 9 C16.5 5.4 14.2 2.5 10 2.5 Z M7.3 10.2 C6.4 10.2 5.7 9.5 5.7 8.6 C5.7 7.7 6.4 7 7.3 7 C8.2 7 8.9 7.7 8.9 8.6 C8.9 9.5 8.2 10.2 7.3 10.2 Z M12.7 10.2 C11.8 10.2 11.1 9.5 11.1 8.6 C11.1 7.7 11.8 7 12.7 7 C13.6 7 14.3 7.7 14.3 8.6 C14.3 9.5 13.6 10.2 12.7 10.2 Z" />
    )}
    {kind === 'warning' && (
      <>
        <polygon points="10,2.5 18,16.8 2,16.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <rect x="9.1" y="7" width="1.8" height="5" />
        <rect x="9.1" y="13.4" width="1.8" height="1.8" />
      </>
    )}
  </svg>
);

export const PixelSpecialCrest: React.FC<{
  size?: number;
  ready?: boolean;
  className?: string;
}> = ({ size = 16, ready = false, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="2" fill={ready ? '#F4EFE4' : '#7A5A32'} />
    <rect x="5" y="3" width="6" height="2" fill={ready ? '#E8CD8A' : '#5E4B38'} />
    <rect x="3" y="5" width="10" height="6" fill={ready ? '#C99E4C' : '#3E3429'} />
    <rect x="5" y="5" width="6" height="6" fill={ready ? '#F4EFE4' : '#7A5A32'} />
    <rect x="6" y="6" width="4" height="4" fill={ready ? '#E8CD8A' : '#26211B'} />
    <rect x="7" y="7" width="2" height="2" fill={ready ? '#F4EFE4' : '#C99E4C'} />
    <rect x="5" y="11" width="6" height="2" fill={ready ? '#E8CD8A' : '#5E4B38'} />
    <rect x="7" y="13" width="2" height="2" fill={ready ? '#F4EFE4' : '#7A5A32'} />
    <rect x="1" y="7" width="2" height="2" fill={ready ? '#E8CD8A' : '#5E4B38'} />
    <rect x="13" y="7" width="2" height="2" fill={ready ? '#E8CD8A' : '#5E4B38'} />
  </svg>
);

export const PixelMenuCrest: React.FC<{ width?: number; className?: string }> = ({
  width = 144,
  className = '',
}) => (
  <svg
    width={width}
    height={Math.round((width * 32) / 48)}
    viewBox="0 0 48 32"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="22" y="2" width="4" height="2" fill="#E8CD8A" />
    <rect x="20" y="4" width="8" height="2" fill="#C99E4C" />
    <rect x="18" y="6" width="12" height="2" fill="#7A5A32" />
    <rect x="16" y="8" width="16" height="12" fill="#0A0807" />
    <rect x="17" y="9" width="14" height="10" fill="#C99E4C" />
    <rect x="18" y="10" width="12" height="8" fill="#1A1714" />
    <rect x="20" y="10" width="8" height="8" fill="#F4EFE4" />
    <rect x="21" y="11" width="6" height="6" fill="#26211B" />
    <rect x="22" y="12" width="4" height="4" fill="#E8CD8A" />
    <rect x="23" y="13" width="2" height="2" fill="#F4EFE4" />
    <rect x="18" y="20" width="12" height="2" fill="#7A5A32" />
    <rect x="20" y="22" width="8" height="2" fill="#C99E4C" />
    <rect x="22" y="24" width="4" height="3" fill="#E8CD8A" />
    {/* Royal ancestral wings */}
    <rect x="6" y="13" width="10" height="2" fill="#7A5A32" />
    <rect x="8" y="12" width="8" height="1" fill="#C99E4C" />
    <rect x="3" y="14" width="5" height="2" fill="#C99E4C" />
    <rect x="2" y="15" width="2" height="1" fill="#E8CD8A" />
    <rect x="32" y="13" width="10" height="2" fill="#7A5A32" />
    <rect x="32" y="12" width="8" height="1" fill="#C99E4C" />
    <rect x="40" y="14" width="5" height="2" fill="#C99E4C" />
    <rect x="44" y="15" width="2" height="1" fill="#E8CD8A" />
  </svg>
);

export const PixelMenuDivider: React.FC<{ width?: number; className?: string }> = ({
  width = 288,
  className = '',
}) => (
  <svg
    width={width}
    height={Math.round((width * 10) / 96)}
    viewBox="0 0 96 10"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="4" width="92" height="2" fill="#7A5A32" />
    <rect x="10" y="4" width="76" height="1" fill="#C99E4C" />
    <rect x="0" y="4" width="4" height="2" fill="#E8CD8A" />
    <rect x="92" y="4" width="4" height="2" fill="#E8CD8A" />
    <rect x="44" y="1" width="8" height="8" fill="#C99E4C" />
    <rect x="46" y="2" width="4" height="6" fill="#F4EFE4" />
    <rect x="38" y="3" width="4" height="4" fill="#E8CD8A" />
    <rect x="54" y="3" width="4" height="4" fill="#E8CD8A" />
  </svg>
);

export type MapMarkerKind = 'kim' | 'objective' | 'poi' | 'important' | 'locked';

export const PixelMapMarker: React.FC<{
  kind: MapMarkerKind;
  size?: number;
  className?: string;
}> = ({ kind, size = 24, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    {kind === 'kim' && (
      <>
        {/* Exclusive Guardian Diamond Crown in Champagne Gold & Royal Ivory */}
        <rect x="7" y="0" width="2" height="2" fill="#F4EFE4" />
        <rect x="4" y="2" width="1" height="2" fill="#E8CD8A" />
        <rect x="11" y="2" width="1" height="2" fill="#E8CD8A" />
        <rect x="6" y="2" width="4" height="1" fill="#0A0807" />
        <rect x="4" y="3" width="8" height="10" fill="#0A0807" />
        <rect x="2" y="5" width="12" height="6" fill="#0A0807" />
        <rect x="7" y="2" width="2" height="12" fill="#C99E4C" />
        <rect x="5" y="4" width="6" height="8" fill="#C99E4C" />
        <rect x="3" y="6" width="10" height="4" fill="#C99E4C" />
        <rect x="6" y="4" width="4" height="8" fill="#E8CD8A" />
        <rect x="4" y="6" width="8" height="4" fill="#E8CD8A" />
        <rect x="7" y="5" width="2" height="6" fill="#F4EFE4" />
        <rect x="5" y="7" width="6" height="2" fill="#F4EFE4" />
      </>
    )}
    {kind === 'objective' && (
      <>
        <rect x="6" y="1" width="4" height="14" fill="#0A0807" />
        <rect x="1" y="6" width="14" height="4" fill="#0A0807" />
        <rect x="3" y="3" width="10" height="10" fill="#0A0807" />
        <rect x="7" y="2" width="2" height="12" fill="#C99E4C" />
        <rect x="2" y="7" width="12" height="2" fill="#C99E4C" />
        <rect x="4" y="4" width="8" height="8" fill="#C98A32" />
        <rect x="6" y="6" width="4" height="4" fill="#E8CD8A" />
        <rect x="7" y="7" width="2" height="2" fill="#F4EFE4" />
      </>
    )}
    {kind === 'poi' && (
      <>
        <rect x="5" y="2" width="6" height="12" fill="#0A0807" />
        <rect x="4" y="4" width="8" height="9" fill="#0A0807" />
        <rect x="6" y="3" width="4" height="10" fill="#C99E4C" />
        <rect x="5" y="5" width="6" height="7" fill="#5B6E43" />
        <rect x="6" y="6" width="4" height="4" fill="#7B9456" />
        <rect x="7" y="7" width="2" height="2" fill="#E8CD8A" />
        <rect x="4" y="13" width="8" height="2" fill="#7A5A32" />
      </>
    )}
    {kind === 'important' && (
      <>
        <rect x="4" y="2" width="8" height="12" fill="#0A0807" />
        <rect x="2" y="4" width="12" height="8" fill="#0A0807" />
        <rect x="5" y="3" width="6" height="10" fill="#7A5A32" />
        <rect x="3" y="5" width="10" height="6" fill="#7A5A32" />
        <rect x="5" y="4" width="6" height="8" fill="#C99E4C" />
        <rect x="4" y="5" width="8" height="6" fill="#C99E4C" />
        <rect x="6" y="6" width="4" height="4" fill="#D6CCB8" />
        <rect x="7" y="7" width="2" height="2" fill="#0A0807" />
      </>
    )}
    {kind === 'locked' && (
      <>
        <rect x="5" y="2" width="6" height="5" fill="#0A0807" />
        <rect x="6" y="3" width="4" height="3" fill="#A89B82" />
        <rect x="7" y="4" width="2" height="2" fill="#0A0807" />
        <rect x="3" y="6" width="10" height="8" fill="#0A0807" />
        <rect x="4" y="7" width="8" height="6" fill="#9E4737" />
        <rect x="5" y="8" width="6" height="4" fill="#5E4B38" />
        <rect x="7" y="9" width="2" height="3" fill="#E8CD8A" />
      </>
    )}
  </svg>
);

export const PixelCompassRose: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Outer octagonal bronze/gold ring */}
    <rect x="10" y="2" width="12" height="28" fill="#0A0807" />
    <rect x="2" y="10" width="28" height="12" fill="#0A0807" />
    <rect x="6" y="6" width="20" height="20" fill="#0A0807" />
    <rect x="11" y="3" width="10" height="26" fill="#332C24" />
    <rect x="3" y="11" width="26" height="10" fill="#332C24" />
    <rect x="7" y="7" width="18" height="18" fill="#1A1714" />
    <rect x="10" y="4" width="12" height="1" fill="#C99E4C" />
    <rect x="10" y="27" width="12" height="1" fill="#7A5A32" />
    <rect x="4" y="10" width="1" height="12" fill="#C99E4C" />
    <rect x="27" y="10" width="1" height="12" fill="#7A5A32" />
    {/* Minor diagonal points */}
    <rect x="8" y="8" width="2" height="2" fill="#7A5A32" />
    <rect x="22" y="8" width="2" height="2" fill="#7A5A32" />
    <rect x="8" y="22" width="2" height="2" fill="#7A5A32" />
    <rect x="22" y="22" width="2" height="2" fill="#7A5A32" />
    {/* North needle (bright Ivory/Champagne) */}
    <rect x="15" y="4" width="2" height="10" fill="#F4EFE4" />
    <rect x="14" y="9" width="1" height="5" fill="#E8CD8A" />
    <rect x="17" y="9" width="1" height="5" fill="#C99E4C" />
    {/* South needle */}
    <rect x="15" y="18" width="2" height="10" fill="#7A5A32" />
    <rect x="14" y="18" width="1" height="5" fill="#C99E4C" />
    <rect x="17" y="18" width="1" height="5" fill="#5E4B38" />
    {/* West & East needles */}
    <rect x="4" y="15" width="10" height="2" fill="#E8CD8A" />
    <rect x="18" y="15" width="10" height="2" fill="#C99E4C" />
    {/* Center royal hub */}
    <rect x="13" y="13" width="6" height="6" fill="#0A0807" />
    <rect x="14" y="14" width="4" height="4" fill="#C99E4C" />
    <rect x="15" y="15" width="2" height="2" fill="#F4EFE4" />
  </svg>
);

export type SilhouetteKind =
  | 'play'
  | 'save'
  | 'settings'
  | 'credits'
  | 'exit'
  | 'confirm'
  | 'back'
  | 'delete'
  | 'inventory'
  | 'equipment'
  | 'shop'
  | 'map'
  | 'control'
  | 'audio'
  | 'language'
  | 'display';

export const PixelButtonSilhouette: React.FC<{
  kind: SilhouetteKind;
  size?: number;
  className?: string;
}> = ({ kind, size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixel-art shrink-0 ${className}`}
    fill="currentColor"
    aria-hidden="true"
  >
    {kind === 'play' && (
      <>
        <rect x="4" y="2" width="2" height="12" />
        <rect x="6" y="3" width="2" height="10" />
        <rect x="8" y="4" width="2" height="8" />
        <rect x="10" y="6" width="2" height="4" />
        <rect x="12" y="7" width="1" height="2" />
      </>
    )}
    {kind === 'save' && (
      <>
        <rect x="2" y="2" width="12" height="12" />
        <rect x="4" y="2" width="8" height="4" fill="#14110E" />
        <rect x="9" y="3" width="2" height="2" />
        <rect x="4" y="8" width="8" height="5" fill="#14110E" />
        <rect x="5" y="9" width="6" height="1" />
        <rect x="5" y="11" width="6" height="1" />
      </>
    )}
    {kind === 'settings' && (
      <>
        <rect x="7" y="1" width="2" height="2" />
        <rect x="7" y="13" width="2" height="2" />
        <rect x="1" y="7" width="2" height="2" />
        <rect x="13" y="7" width="2" height="2" />
        <rect x="3" y="3" width="2" height="2" />
        <rect x="11" y="3" width="2" height="2" />
        <rect x="3" y="11" width="2" height="2" />
        <rect x="11" y="11" width="2" height="2" />
        <rect x="4" y="4" width="8" height="8" />
        <rect x="6" y="6" width="4" height="4" fill="#14110E" />
      </>
    )}
    {kind === 'credits' && (
      <>
        <rect x="7" y="1" width="2" height="14" />
        <rect x="1" y="7" width="14" height="2" />
        <rect x="5" y="5" width="6" height="6" />
        <rect x="7" y="7" width="2" height="2" fill="#14110E" />
      </>
    )}
    {kind === 'exit' && (
      <>
        <rect x="2" y="2" width="6" height="1" />
        <rect x="2" y="2" width="1" height="12" />
        <rect x="2" y="13" width="6" height="1" />
        <rect x="6" y="7" width="7" height="2" />
        <rect x="10" y="5" width="2" height="2" />
        <rect x="12" y="6" width="2" height="4" />
        <rect x="10" y="9" width="2" height="2" />
      </>
    )}
    {kind === 'confirm' && (
      <>
        <rect x="2" y="8" width="2" height="2" />
        <rect x="4" y="10" width="2" height="2" />
        <rect x="6" y="10" width="2" height="2" />
        <rect x="8" y="8" width="2" height="2" />
        <rect x="10" y="6" width="2" height="2" />
        <rect x="12" y="4" width="2" height="2" />
      </>
    )}
    {kind === 'back' && (
      <>
        <rect x="2" y="7" width="2" height="2" />
        <rect x="4" y="5" width="2" height="2" />
        <rect x="4" y="9" width="2" height="2" />
        <rect x="6" y="3" width="2" height="2" />
        <rect x="6" y="11" width="2" height="2" />
        <rect x="4" y="7" width="10" height="2" />
      </>
    )}
    {kind === 'delete' && (
      <>
        <rect x="3" y="3" width="2" height="2" />
        <rect x="5" y="5" width="2" height="2" />
        <rect x="7" y="7" width="2" height="2" />
        <rect x="9" y="9" width="2" height="2" />
        <rect x="11" y="11" width="2" height="2" />
        <rect x="11" y="3" width="2" height="2" />
        <rect x="9" y="5" width="2" height="2" />
        <rect x="5" y="9" width="2" height="2" />
        <rect x="3" y="11" width="2" height="2" />
      </>
    )}
    {kind === 'inventory' && (
      <>
        <rect x="2" y="2" width="5" height="5" />
        <rect x="9" y="2" width="5" height="5" />
        <rect x="2" y="9" width="5" height="5" />
        <rect x="9" y="9" width="5" height="5" />
      </>
    )}
    {kind === 'equipment' && (
      <>
        <rect x="4" y="2" width="8" height="2" />
        <rect x="3" y="4" width="10" height="6" />
        <rect x="4" y="10" width="8" height="2" />
        <rect x="6" y="12" width="4" height="2" />
        <rect x="7" y="5" width="2" height="5" fill="#14110E" />
      </>
    )}
    {kind === 'shop' && (
      <>
        <rect x="5" y="2" width="6" height="2" />
        <rect x="3" y="4" width="10" height="8" />
        <rect x="5" y="12" width="6" height="2" />
        <rect x="7" y="5" width="2" height="6" fill="#14110E" />
      </>
    )}
    {kind === 'map' && (
      <>
        <rect x="7" y="1" width="2" height="4" />
        <rect x="7" y="11" width="2" height="4" />
        <rect x="1" y="7" width="4" height="2" />
        <rect x="11" y="7" width="4" height="2" />
        <rect x="5" y="5" width="6" height="6" />
        <rect x="7" y="7" width="2" height="2" fill="#14110E" />
      </>
    )}
    {kind === 'control' && (
      <>
        <rect x="2" y="5" width="12" height="6" />
        <rect x="4" y="6" width="2" height="4" fill="#14110E" />
        <rect x="3" y="7" width="4" height="2" fill="#14110E" />
        <rect x="10" y="6" width="2" height="2" fill="#14110E" />
        <rect x="11" y="8" width="2" height="2" fill="#14110E" />
      </>
    )}
    {kind === 'audio' && (
      <>
        <rect x="2" y="6" width="3" height="4" />
        <rect x="5" y="4" width="2" height="8" />
        <rect x="7" y="2" width="2" height="12" />
        <rect x="11" y="5" width="1" height="6" />
        <rect x="13" y="3" width="1" height="10" />
      </>
    )}
    {kind === 'language' && (
      <>
        <rect x="2" y="3" width="12" height="1" />
        <rect x="2" y="12" width="12" height="1" />
        <rect x="2" y="3" width="1" height="10" />
        <rect x="13" y="3" width="1" height="10" />
        <rect x="7" y="3" width="2" height="10" />
        <rect x="2" y="7" width="12" height="2" />
      </>
    )}
    {kind === 'display' && (
      <>
        <rect x="1" y="2" width="14" height="9" />
        <rect x="3" y="4" width="10" height="5" fill="#14110E" />
        <rect x="7" y="11" width="2" height="2" />
        <rect x="4" y="13" width="8" height="1" />
      </>
    )}
  </svg>
);


