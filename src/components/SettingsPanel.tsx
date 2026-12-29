import React, { useState } from 'react';
import { RESOLUTIONS, DEFAULT_SETTINGS } from '../data/molimoData';
import { MolimoSettingsData, SettingsCategory } from '../types/molimo';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface SettingsPanelProps {
  settings: MolimoSettingsData;
  onApply: (next: MolimoSettingsData) => void;
  onClose: () => void;
}

const CATEGORIES: { id: SettingsCategory; label: string }[] = [
  { id: 'control', label: 'Control' },
  { id: 'audio', label: 'Audio' },
  { id: 'display', label: 'Display' },
  { id: 'language', label: 'Language' },
];

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onApply,
  onClose,
}) => {
  const [category, setCategory] = useState<SettingsCategory>('control');
  const [draft, setDraft] = useState<MolimoSettingsData>({ ...settings });

  const update = <K extends keyof MolimoSettingsData>(
    key: K,
    value: MolimoSettingsData[K]
  ) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'masterVolume' || key === 'uiVolume') {
        audioManager.setVolumes(next.masterVolume, next.uiVolume);
      }
      return next;
    });
  };

  const handleRestoreControls = () => {
    setDraft((prev) => ({
      ...prev,
      leftDeadzone: DEFAULT_SETTINGS.leftDeadzone,
      sensitivity: DEFAULT_SETTINGS.sensitivity,
      vibration: DEFAULT_SETTINGS.vibration,
    }));
    audioManager.playEnter();
  };

  const handleCancel = () => {
    audioManager.setVolumes(settings.masterVolume, settings.uiVolume);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0B09]/82 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden border border-[#7A5E3B]/80 bg-[#14110E] shadow-2xl clip-scifi">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#5B4732]/60 bg-[#17130F] px-6 py-4">
          <div>
            <p className="font-mono-tab text-[10px] tracking-[0.26em] text-[#C8A25A] uppercase">
              Molimo · Configuration
            </p>
            <h2 className="font-display text-xl font-bold tracking-[0.2em] text-[#EFE3C8] uppercase">
              Settings
            </h2>
          </div>
          <div className="flex items-center gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  audioManager.playSelect();
                  setCategory(cat.id);
                }}
                className={`cursor-pointer border px-3 py-1.5 font-display text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors clip-chamfer-sm ${
                  category === cat.id
                    ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                    : 'border-[#5B4732]/50 bg-[#1D1712] text-[#D8C7A4] hover:border-[#C8A25A]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {category === 'control' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-display tracking-[0.12em] text-[#EFE3C8] uppercase">
                    Left Stick Deadzone
                  </span>
                  <span className="font-mono-tab text-[#C8A25A]">
                    {Math.round(draft.leftDeadzone * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.45}
                  step={0.01}
                  value={draft.leftDeadzone}
                  onChange={(e) => update('leftDeadzone', Number(e.target.value))}
                  className="molimo-slider w-full"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-display tracking-[0.12em] text-[#EFE3C8] uppercase">
                    Pointer / Camera Sensitivity
                  </span>
                  <span className="font-mono-tab text-[#C8A25A]">
                    {draft.sensitivity.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.05}
                  value={draft.sensitivity}
                  onChange={(e) => update('sensitivity', Number(e.target.value))}
                  className="molimo-slider w-full"
                />
              </div>

              <div className="flex items-center justify-between border border-[#5B4732]/50 bg-[#17130F] p-4 clip-chamfer-sm">
                <div>
                  <p className="font-display text-xs tracking-[0.12em] text-[#EFE3C8] uppercase">
                    Gamepad Vibration
                  </p>
                  <p className="mt-0.5 text-xs text-[#A69578]">
                    Feedback háptico em impactos e menus.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSelect();
                    update('vibration', !draft.vibration);
                  }}
                  className="cursor-pointer"
                >
                  <img
                    src={
                      draft.vibration
                        ? '/Art/Buttons/menu_toggle_on.png'
                        : '/Art/Buttons/menu_toggle_off.png'
                    }
                    alt={draft.vibration ? 'ON' : 'OFF'}
                    className="h-7 w-14 object-contain"
                  />
                </button>
              </div>

              <div className="pt-2">
                <SciFiButton
                  size="sm"
                  variant="ghost"
                  showChevron={false}
                  onClick={handleRestoreControls}
                >
                  Restore Default Controls
                </SciFiButton>
              </div>
            </div>
          )}

          {category === 'audio' && (
            <div className="space-y-5">
              {(
                [
                  ['masterVolume', 'Master Volume'],
                  ['musicVolume', 'Music Volume'],
                  ['sfxVolume', 'SFX Volume'],
                  ['uiVolume', 'UI Volume (3-Sound System)'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex flex-col gap-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-display tracking-[0.12em] text-[#EFE3C8] uppercase">
                      {label}
                    </span>
                    <span className="font-mono-tab text-[#C8A25A]">
                      {Math.round(draft[key] * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={draft[key]}
                    onChange={(e) => update(key, Number(e.target.value))}
                    className="molimo-slider w-full"
                  />
                </div>
              ))}
              <div className="mt-2 flex flex-wrap gap-2 border-t border-[#5B4732]/40 pt-4">
                <SciFiButton
                  size="sm"
                  variant="ghost"
                  showChevron={false}
                  soundOnClick="none"
                  onClick={() => audioManager.playSelect()}
                >
                  Test UI_Select
                </SciFiButton>
                <SciFiButton
                  size="sm"
                  variant="ghost"
                  showChevron={false}
                  soundOnClick="none"
                  onClick={() => audioManager.playEnter()}
                >
                  Test UI_Enter
                </SciFiButton>
                <SciFiButton
                  size="sm"
                  variant="ghost"
                  showChevron={false}
                  soundOnClick="none"
                  onClick={() => audioManager.playExit()}
                >
                  Test UI_Exit
                </SciFiButton>
              </div>
            </div>
          )}

          {category === 'display' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2">
                <span className="font-display text-xs tracking-[0.12em] text-[#EFE3C8] uppercase">
                  Resolution
                </span>
                <select
                  value={draft.resolutionIndex}
                  onChange={(e) =>
                    update('resolutionIndex', Number(e.target.value))
                  }
                  className="border border-[#7A5E3B]/70 bg-[#17130F] px-3 py-2.5 font-mono-tab text-xs text-[#EFE3C8] outline-none clip-chamfer-sm"
                >
                  {RESOLUTIONS.map((res, idx) => (
                    <option key={res} value={idx}>
                      {res}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-display text-xs tracking-[0.12em] text-[#EFE3C8] uppercase">
                  Display Mode
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Fullscreen', 'Windowed', 'Borderless'] as const).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          audioManager.playSelect();
                          update('displayMode', mode);
                        }}
                        className={`cursor-pointer border py-2 font-display text-[11px] font-semibold tracking-[0.12em] uppercase clip-chamfer-sm ${
                          draft.displayMode === mode
                            ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                            : 'border-[#5B4732]/60 bg-[#1D1712] text-[#D8C7A4]'
                        }`}
                      >
                        {mode}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border border-[#5B4732]/50 bg-[#17130F] p-4 clip-chamfer-sm">
                <div>
                  <p className="font-display text-xs tracking-[0.12em] text-[#EFE3C8] uppercase">
                    VSync
                  </p>
                  <p className="mt-0.5 text-xs text-[#A69578]">
                    Sincroniza a taxa de fotogramas com o monitor.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playSelect();
                    update('vsync', !draft.vsync);
                  }}
                  className="cursor-pointer"
                >
                  <img
                    src={
                      draft.vsync
                        ? '/Art/Buttons/menu_toggle_on.png'
                        : '/Art/Buttons/menu_toggle_off.png'
                    }
                    alt={draft.vsync ? 'ON' : 'OFF'}
                    className="h-7 w-14 object-contain"
                  />
                </button>
              </div>
            </div>
          )}

          {category === 'language' && (
            <div className="space-y-4">
              <div className="border border-[#C8A25A]/45 bg-[#1D1712]/70 p-4 text-xs text-[#E6D3A3] clip-chamfer-sm">
                A seleção dinâmica de idioma está marcada como{' '}
                <strong className="font-semibold text-[#EFE3C8]">
                  Temporariamente Indisponível
                </strong>{' '}
                no UI Kit v2 (Português / English).
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SciFiButton disabled align="center">
                  Português — Indisponível
                </SciFiButton>
                <SciFiButton disabled align="center">
                  English — Indisponível
                </SciFiButton>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#5B4732]/60 bg-[#17130F] px-6 py-4">
          <SciFiButton
            size="sm"
            variant="ghost"
            soundOnClick="exit"
            showChevron={false}
            onClick={handleCancel}
          >
            Cancel
          </SciFiButton>
          <SciFiButton
            size="sm"
            variant="primary"
            showChevron={false}
            onClick={() => onApply(draft)}
          >
            Apply
          </SciFiButton>
        </div>
      </div>
    </div>
  );
};
