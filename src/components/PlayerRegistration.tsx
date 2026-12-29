import React, { useEffect, useState, useCallback } from 'react';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface PlayerRegistrationProps {
  slotId: number;
  initialName?: string;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', 'ENT'],
];

const MIN_CHARS = 2;
const MAX_CHARS = 16;

export const PlayerRegistration: React.FC<PlayerRegistrationProps> = ({
  slotId,
  initialName = '',
  onConfirm,
  onCancel,
}) => {
  const [name, setName] = useState(initialName);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const pulseKey = (key: string) => {
    setActiveKey(key);
    window.setTimeout(() => {
      setActiveKey((curr) => (curr === key ? null : curr));
    }, 120);
  };

  const handleConfirm = useCallback(() => {
    const trimmed = name.trim();
    if (trimmed.length < MIN_CHARS) {
      audioManager.playExit();
      setFeedback(`O nome deve ter pelo menos ${MIN_CHARS} caracteres.`);
      return;
    }
    audioManager.playEnter();
    onConfirm(trimmed);
  }, [name, onConfirm]);

  const handleKeyPress = useCallback(
    (key: string) => {
      pulseKey(key);
      if (key === 'ENT') {
        handleConfirm();
        return;
      }
      setFeedback(null);
      setName((prev) => {
        if (prev.length >= MAX_CHARS) {
          audioManager.playExit();
          setFeedback(`Limite máximo de ${MAX_CHARS} caracteres atingido.`);
          return prev;
        }
        audioManager.playSelect();
        return prev + key;
      });
    },
    [handleConfirm]
  );

  const handleDelete = useCallback(() => {
    setFeedback(null);
    setName((prev) => {
      if (prev.length === 0) return prev;
      audioManager.playExit();
      return prev.slice(0, -1);
    });
  }, []);

  const handleSpace = useCallback(() => {
    setFeedback(null);
    setName((prev) => {
      if (prev.length === 0 || prev.length >= MAX_CHARS || prev.endsWith(' ')) {
        return prev;
      }
      audioManager.playSelect();
      return prev + ' ';
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        pulseKey('ENT');
        handleConfirm();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleDelete();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        audioManager.playExit();
        onCancel();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleSpace();
      } else if (/^[a-zA-Z-]$/.test(e.key)) {
        e.preventDefault();
        handleKeyPress(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleConfirm, handleDelete, handleKeyPress, handleSpace, onCancel]);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0D0B09] p-4 sm:p-6">
      <img
        src="/Art/Backgrounds/desolate_solar_ruins_bg.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <img
        src="/Art/Backgrounds/registration_scrim.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-85"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center border border-[#7A5E3B]/75 bg-[#14110E]/92 p-6 shadow-2xl clip-scifi sm:p-8">
        {/* Header */}
        <span className="font-mono-tab text-[10px] tracking-[0.26em] text-[#C8A25A] uppercase">
          SAVE SLOT 0{slotId}
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold tracking-[0.28em] text-[#EFE3C8] uppercase sm:text-3xl">
          ENTER NAME
        </h2>
        <img
          src="/Art/Panels/divider_gold_diamond.png"
          alt=""
          aria-hidden="true"
          className="my-4 h-3 w-48 object-contain opacity-80"
        />

        {/* Name Display Field */}
        <div className="relative flex h-16 w-full max-w-md items-center justify-center border-2 border-[#C8A25A]/80 bg-[#0D0B09]/95 px-6 shadow-inner clip-chamfer-sm">
          <span className="font-display text-2xl font-bold tracking-[0.24em] text-[#EFE3C8] uppercase">
            {name}
          </span>
          <span
            className="ml-1 inline-block h-7 w-[3px] bg-[#E6D3A3] animate-caret-blink"
            aria-hidden="true"
          />
          <span className="absolute right-3 bottom-1.5 font-mono-tab text-[10px] text-[#A69578]">
            {name.length}/{MAX_CHARS}
          </span>
        </div>

        {/* Validation Feedback */}
        <div className="mt-2 h-5 text-center">
          {feedback && (
            <p className="text-xs font-medium text-[#C76D5C]">{feedback}</p>
          )}
        </div>

        {/* 3-Row QWERTY Virtual Keyboard */}
        <div className="mt-3 flex w-full flex-col items-center gap-2">
          {KEY_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
              {row.map((key) => {
                const isEnt = key === 'ENT';
                const isPressed = activeKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeyPress(key)}
                    className={`flex h-11 cursor-pointer items-center justify-center border font-display text-sm font-bold tracking-[0.1em] uppercase transition-all clip-chamfer-sm ${
                      isEnt ? 'w-16 sm:w-20' : 'w-9 sm:w-11'
                    } ${
                      isEnt
                        ? isPressed
                          ? 'border-[#EFE3C8] bg-[#EFE3C8] text-[#110E0B] scale-95'
                          : 'border-[#E6D3A3] bg-[#C8A25A] text-[#110E0B] hover:bg-[#E6D3A3]'
                        : isPressed
                          ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B] scale-95'
                          : 'border-[#7A5E3B]/75 bg-[#1D1712] text-[#EFE3C8] hover:border-[#E6D3A3] hover:bg-[#282119]'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Space key */}
          <button
            type="button"
            onClick={handleSpace}
            className="mt-1 h-9 w-56 cursor-pointer border border-[#5B4732]/75 bg-[#17130F] font-mono-tab text-[10px] tracking-[0.22em] text-[#D8C7A4] uppercase transition-colors hover:border-[#C8A25A] hover:text-[#EFE3C8] clip-chamfer-sm"
          >
            SPACE
          </button>
        </div>

        {/* Bottom Pill Action Bar: [A] CONFIRM | [X] DELETE | [B] CANCEL */}
        <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-3 border-t border-[#5B4732]/50 pt-5">
          <SciFiButton
            size="sm"
            variant="primary"
            align="center"
            showChevron={false}
            soundOnClick="none"
            onClick={handleConfirm}
            className="min-w-[130px]"
          >
            [A] CONFIRM
          </SciFiButton>
          <SciFiButton
            size="sm"
            variant="normal"
            align="center"
            showChevron={false}
            soundOnClick="none"
            onClick={handleDelete}
            className="min-w-[120px]"
          >
            [X] DELETE
          </SciFiButton>
          <SciFiButton
            size="sm"
            variant="ghost"
            align="center"
            showChevron={false}
            soundOnClick="exit"
            onClick={onCancel}
            className="min-w-[120px]"
          >
            [B] CANCEL
          </SciFiButton>
        </div>
      </div>
    </div>
  );
};
