import React from 'react';
import { CREDITS_INFO } from '../data/molimoData';
import { SciFiButton } from './SciFiButton';

interface CreditsPanelProps {
  onClose: () => void;
}

export const CreditsPanel: React.FC<CreditsPanelProps> = ({ onClose }) => {
  const rows = [
    ['Developer', CREDITS_INFO.gameDeveloper],
    ['Programming', CREDITS_INFO.programming],
    ['Art Direction', CREDITS_INFO.artDirection],
    ['Audio System', CREDITS_INFO.musicAndSound],
    ['Special Thanks', CREDITS_INFO.specialThanks],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/84 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg border border-[#7A5E3B]/80 bg-[#14110E] p-8 text-center shadow-2xl clip-scifi">
        <p className="font-mono-tab text-[10px] tracking-[0.28em] text-[#C8A25A] uppercase">
          Credits
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-[0.18em] text-[#EFE3C8] uppercase">
          {CREDITS_INFO.gameTitle}
        </h2>
        <img
          src="/Art/Panels/divider_gold_diamond.png"
          alt=""
          aria-hidden="true"
          className="mx-auto my-5 h-3.5 w-48 object-contain opacity-80"
        />

        <div className="space-y-4">
          {rows.map(([role, value]) => (
            <div key={role}>
              <p className="font-mono-tab text-[10px] tracking-[0.2em] text-[#A69578] uppercase">
                {role}
              </p>
              <p className="mt-0.5 font-display text-sm font-semibold tracking-[0.1em] text-[#EFE3C8]">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <SciFiButton
            size="sm"
            variant="primary"
            align="center"
            soundOnClick="exit"
            onClick={onClose}
            className="w-40"
          >
            Back
          </SciFiButton>
        </div>
      </div>
    </div>
  );
};
