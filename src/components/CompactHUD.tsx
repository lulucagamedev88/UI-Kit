import React from 'react';
import { MessageSquare, ShieldAlert, Sparkles, Zap, Heart } from 'lucide-react';
import { SciFiButton } from './SciFiButton';

interface CompactHUDProps {
  hp: number;
  maxHp: number;
  trailHp: number;
  hpFlash: 'none' | 'damage' | 'heal';
  stamina: number;
  maxStamina: number;
  xp: number;
  maxXp: number;
  level: number;
  xpFlashing: boolean;
  dialogue: { speaker: string; line: string } | null;
  onDismissDialogue: () => void;
}

export const CompactHUDWidget: React.FC<CompactHUDProps> = ({
  hp,
  maxHp,
  trailHp,
  hpFlash,
  stamina,
  maxStamina,
  xp,
  maxXp,
  level,
  xpFlashing,
}) => {
  const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
  const trailPct = Math.max(0, Math.min(100, (trailHp / Math.max(1, maxHp)) * 100));
  const staminaPct = Math.max(0, Math.min(100, (stamina / Math.max(1, maxStamina)) * 100));
  const xpPct = Math.max(0, Math.min(100, (xp / Math.max(1, maxXp)) * 100));
  const isCritical = hp / Math.max(1, maxHp) <= 0.25;

  const hpFillColor =
    hpFlash === 'damage'
      ? '#F07A68'
      : hpFlash === 'heal'
        ? '#EFE3C8'
        : isCritical
          ? '#A83B3B'
          : '#8C2D2D';

  return (
    <div
      className={`relative flex h-[66px] w-[274px] items-center gap-2.5 border bg-[#14110E]/92 p-2 shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-sm clip-chamfer-sm transition-colors ${
        isCritical
          ? 'border-[#A83B3B] animate-critical-pulse'
          : 'border-[#7A5E3B]/75'
      }`}
    >
      {/* Portrait (44x44 official compact ratio) */}
      <div
        className={`relative h-[46px] w-[46px] shrink-0 overflow-hidden border bg-[#0D0B09] ${
          isCritical ? 'border-[#C76D5C]' : 'border-[#C8A25A]/75'
        }`}
      >
        <img
          src={
            isCritical
              ? '/Art/HUD/hud_portrait_critical.png'
              : '/Art/HUD/hud_portrait_demo.png'
          }
          alt="Retrato de Kim"
          className="h-full w-full object-cover"
        />
        <img
          src={
            isCritical
              ? '/Art/HUD/hud_portrait_critical.png'
              : '/Art/HUD/hud_portrait_frame.png'
          }
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            isCritical ? 'opacity-25' : 'opacity-90'
          }`}
        />
      </div>

      {/* Bars Column */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
        {/* Ruby HP Bar with delayed #4A1212 trail */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between font-mono-tab text-[9px] leading-none">
            <span className="tracking-[0.12em] text-[#D8C7A4]/85 uppercase">HP</span>
            <span
              className={
                isCritical ? 'font-semibold text-[#E07A68]' : 'text-[#EFE3C8]'
              }
            >
              {Math.round(hp)}/{Math.round(maxHp)}
            </span>
          </div>
          <div className="relative h-[9px] w-full overflow-hidden border border-[#5B4732]/85 bg-[#0D0B09]">
            {/* Delayed trail */}
            <div
              className="absolute inset-y-0 left-0 bg-[#4A1212]"
              style={{
                width: `${trailPct}%`,
                transition: 'width 500ms cubic-bezier(0.215, 0.61, 0.355, 1)',
              }}
            />
            {/* Foreground ruby fill */}
            <div
              className="absolute inset-y-0 left-0"
              style={{
                width: `${hpPct}%`,
                backgroundColor: hpFillColor,
                transition:
                  'width 150ms cubic-bezier(0.215, 0.61, 0.355, 1), background-color 120ms ease-out',
              }}
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/15" />
          </div>
        </div>

        {/* Stamina Bar */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between font-mono-tab text-[8.5px] leading-none">
            <span className="tracking-[0.12em] text-[#A69578] uppercase">ST</span>
            <span className="text-[#D8C7A4]">
              {Math.round(stamina)}/{Math.round(maxStamina)}
            </span>
          </div>
          <div className="relative h-[6px] w-full overflow-hidden border border-[#5B4732]/70 bg-[#0D0B09]">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#A69578] to-[#DFCFA6]"
              style={{
                width: `${staminaPct}%`,
                transition: 'width 150ms cubic-bezier(0.215, 0.61, 0.355, 1)',
              }}
            />
          </div>
        </div>

        {/* XP Bar + Level (NV.X) */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center justify-between font-mono-tab text-[8.5px] leading-none">
            <span className="font-semibold tracking-[0.1em] text-[#C8A25A] uppercase">
              XP · NV.{level}
            </span>
            <span className="text-[#E6D3A3]/80">
              {xp}/{maxXp}
            </span>
          </div>
          <div className="relative h-[4px] w-full overflow-hidden bg-[#282119]">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#C8A25A] to-[#EFE3C8]"
              style={{
                width: `${xpPct}%`,
                transition: 'width 200ms cubic-bezier(0.215, 0.61, 0.355, 1)',
              }}
            />
            {xpFlashing && (
              <div className="absolute inset-0 bg-[#EFE3C8] animate-xp-flash" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface HUDShowcaseProps extends CompactHUDProps {
  playerName: string;
  onDamage: (amount: number) => void;
  onHeal: (amount: number) => void;
  onConsumeStamina: (amount: number) => void;
  onRestoreStamina: (amount: number) => void;
  onAddXP: (amount: number) => void;
  onToggleDialogue: () => void;
}

export const HUDShowcase: React.FC<HUDShowcaseProps> = ({
  playerName,
  hp,
  maxHp,
  dialogue,
  onDismissDialogue,
  onDamage,
  onHeal,
  onConsumeStamina,
  onRestoreStamina,
  onAddXP,
  onToggleDialogue,
}) => {
  const isCritical = hp / Math.max(1, maxHp) <= 0.25;

  return (
    <div className="relative flex h-full w-full flex-col justify-between p-6">
      {/* Center ambient framing */}
      <div className="pointer-events-none flex flex-1 flex-col items-center justify-center text-center">
        <p className="font-mono-tab text-[10px] tracking-[0.28em] text-[#C8A25A]/80 uppercase">
          Gameplay HUD Compacto · 236×58 Ratio
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.2em] text-[#EFE3C8]/90 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] uppercase sm:text-4xl">
          Santuário Interior
        </h2>
        <p className="mt-2 max-w-md text-xs text-[#D8C7A4]/80">
          O HUD de topo-esquerdo permanece visível em todos os ecrãs. Utilize os controlos abaixo para testar o esgotamento da barra de vida, pulso crítico, stamina, XP e diálogo sob demanda.
        </p>
        {isCritical && (
          <div className="mt-4 inline-flex items-center gap-2 border border-[#A83B3B] bg-[#3D1515]/80 px-3 py-1 font-mono-tab text-[10px] tracking-[0.18em] text-[#EFE3C8] uppercase clip-chamfer-sm animate-critical-pulse">
            <ShieldAlert className="h-3.5 w-3.5 text-[#E07A68]" />
            <span>Estado Crítico (≤ 25% HP)</span>
          </div>
        )}
      </div>

      {/* On-demand Dialogue Box (hidden by default) */}
      {dialogue && (
        <div className="mx-auto mb-5 w-full max-w-2xl border border-[#C8A25A]/80 bg-[#14110E]/95 p-5 shadow-2xl clip-scifi">
          <div className="flex items-center justify-between border-b border-[#5B4732]/50 pb-2">
            <span className="font-display text-xs font-bold tracking-[0.2em] text-[#E6D3A3] uppercase">
              {dialogue.speaker}
            </span>
            <button
              type="button"
              onClick={onDismissDialogue}
              className="cursor-pointer font-mono-tab text-[10px] tracking-[0.16em] text-[#A69578] uppercase hover:text-[#EFE3C8]"
            >
              Fechar [ESC]
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#EFE3C8]">
            {dialogue.line.replace('{player}', playerName)}
          </p>
        </div>
      )}

      {/* Interactive Animation Lab Strip */}
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-2 border border-[#5B4732]/65 bg-[#14110E]/90 p-3 backdrop-blur-sm clip-chamfer-sm">
        <SciFiButton
          size="sm"
          variant="danger"
          showChevron={false}
          onClick={() => onDamage(18)}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>-18 HP</span>
        </SciFiButton>
        <SciFiButton
          size="sm"
          variant="danger"
          showChevron={false}
          onClick={() => onDamage(40)}
        >
          <span>-40 HP</span>
        </SciFiButton>
        <SciFiButton
          size="sm"
          variant="normal"
          showChevron={false}
          onClick={() => onHeal(30)}
        >
          <Heart className="h-3.5 w-3.5" />
          <span>+30 HP</span>
        </SciFiButton>
        <span className="mx-1 hidden h-6 w-px bg-[#5B4732]/60 sm:inline-block" />
        <SciFiButton
          size="sm"
          variant="ghost"
          showChevron={false}
          onClick={() => onConsumeStamina(28)}
        >
          <Zap className="h-3.5 w-3.5" />
          <span>-28 ST</span>
        </SciFiButton>
        <SciFiButton
          size="sm"
          variant="ghost"
          showChevron={false}
          onClick={() => onRestoreStamina(35)}
        >
          <span>+35 ST</span>
        </SciFiButton>
        <span className="mx-1 hidden h-6 w-px bg-[#5B4732]/60 sm:inline-block" />
        <SciFiButton
          size="sm"
          variant="primary"
          showChevron={false}
          onClick={() => onAddXP(45)}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>+45 XP</span>
        </SciFiButton>
        <SciFiButton
          size="sm"
          variant="normal"
          showChevron={false}
          onClick={onToggleDialogue}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{dialogue ? 'Ocultar Diálogo' : 'Mostrar Diálogo'}</span>
        </SciFiButton>
      </div>
    </div>
  );
};
