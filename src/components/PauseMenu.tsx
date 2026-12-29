import React from 'react';
import { SciFiButton } from './SciFiButton';

interface PauseMenuProps {
  playerName: string;
  slotId: number | null;
  onResume: () => void;
  onOpenSettings: () => void;
  onReturnMainMenu: () => void;
  onQuit: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  playerName,
  slotId,
  onResume,
  onOpenSettings,
  onReturnMainMenu,
  onQuit,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0D0B09]/78 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-sm flex-col items-center border border-[#7A5E3B]/80 bg-[#14110E]/96 p-8 shadow-2xl clip-scifi">
        <p className="font-mono-tab text-[10px] tracking-[0.26em] text-[#C8A25A] uppercase">
          {slotId ? `Slot 0${slotId} · ${playerName}` : playerName}
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-[0.26em] text-[#EFE3C8] uppercase">
          PAUSED
        </h2>
        <img
          src="/Art/Panels/divider_gold_diamond.png"
          alt=""
          aria-hidden="true"
          className="my-5 h-3 w-44 object-contain opacity-80"
        />

        <div className="flex w-full flex-col gap-2.5">
          <SciFiButton size="lg" variant="primary" onClick={onResume}>
            RESUME
          </SciFiButton>
          <SciFiButton size="lg" onClick={onOpenSettings}>
            SETTINGS
          </SciFiButton>
          <SciFiButton size="lg" soundOnClick="exit" onClick={onReturnMainMenu}>
            MAIN MENU
          </SciFiButton>
          <SciFiButton
            size="lg"
            variant="danger"
            soundOnClick="exit"
            onClick={onQuit}
          >
            QUIT GAME
          </SciFiButton>
        </div>
      </div>
    </div>
  );
};
