import React from 'react';
import { SciFiButton } from './SciFiButton';
import { Watermark } from './Watermark';

interface MainMenuProps {
  hasValidSave: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
  onOpenQuit: () => void;
  onJumpToGameplay: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  hasValidSave,
  onNewGame,
  onContinue,
  onOpenSettings,
  onOpenCredits,
  onOpenQuit,
  onJumpToGameplay,
}) => {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0D0B09]">
      {/* Official desolate solar ruins backdrop */}
      <img
        src="/Art/Backgrounds/desolate_solar_ruins_bg.png"
        alt="Ruínas Solares de Molimo"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Left directional scrim matching menu_scrim_left.png */}
      <img
        src="/Art/Backgrounds/menu_scrim_left.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-[72%] object-cover opacity-90"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D0B09]/92 via-[#0D0B09]/55 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0B09]/85 via-transparent to-[#0D0B09]/35" />

      {/* Main vertical layout */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-center px-10 sm:px-14 md:max-w-lg md:px-16">
        {/* Logo Lockup */}
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C8A25A]/70" />
            <span className="font-mono-tab text-[10px] tracking-[0.28em] text-[#C8A25A] uppercase">
              UI Kit v2
            </span>
          </div>
          <h1 className="font-display text-5xl font-bold tracking-[0.24em] text-[#EFE3C8] drop-shadow-[0_6px_24px_rgba(0,0,0,0.8)] sm:text-6xl">
            MOLIMO
          </h1>
          <div className="mt-2.5 flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-[#C8A25A] to-transparent" />
            <p className="font-display text-xs font-semibold tracking-[0.38em] text-[#E6D3A3] uppercase sm:text-sm">
              A Luz Eterna
            </p>
          </div>
          <img
            src="/Art/Panels/divider_gold_diamond.png"
            alt=""
            aria-hidden="true"
            className="mt-5 h-3.5 w-52 object-contain opacity-80"
          />
        </div>

        {/* Exact 5 official menu buttons */}
        <nav className="flex w-64 flex-col gap-2.5 sm:w-72" aria-label="Menu Principal">
          <SciFiButton size="lg" onClick={onNewGame} selected>
            NEW GAME
          </SciFiButton>
          <SciFiButton
            size="lg"
            disabled={!hasValidSave}
            onClick={onContinue}
          >
            CONTINUE
          </SciFiButton>
          <SciFiButton size="lg" onClick={onOpenSettings}>
            SETTINGS
          </SciFiButton>
          <SciFiButton size="lg" onClick={onOpenCredits}>
            CREDITS
          </SciFiButton>
          <SciFiButton
            size="lg"
            variant="danger"
            soundOnClick="exit"
            onClick={onOpenQuit}
          >
            QUIT GAME
          </SciFiButton>
        </nav>

        {/* Direct preview link to jump straight into the Gameplay UI Kit showcase */}
        <div className="mt-8 border-t border-[#5B4732]/40 pt-4">
          <SciFiButton
            size="sm"
            variant="ghost"
            showChevron={false}
            align="center"
            onClick={onJumpToGameplay}
            className="w-64 sm:w-72"
          >
            OPEN GAMEPLAY UI KIT
          </SciFiButton>
        </div>
      </div>

      {/* Discreet watermark: "Luluca GameDev 2027" */}
      <Watermark />
    </div>
  );
};
