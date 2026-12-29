import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { SaveSlotData } from '../types/molimo';
import { formatDate, formatPlaytime } from '../utils/storage';
import { SciFiButton } from './SciFiButton';
import { ConfirmModal } from './ConfirmModal';

interface SaveSlotPanelProps {
  slots: SaveSlotData[];
  onSelectSlot: (slotId: number) => void;
  onDeleteSlot: (slotId: number) => void;
  onBack: () => void;
}

export const SaveSlotPanel: React.FC<SaveSlotPanelProps> = ({
  slots,
  onSelectSlot,
  onDeleteSlot,
  onBack,
}) => {
  const [slotToDelete, setSlotToDelete] = useState<number | null>(null);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0D0B09] p-6">
      <img
        src="/Art/Backgrounds/desolate_solar_ruins_bg.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-[#0D0B09]/70 backdrop-blur-[2px]" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col border border-[#7A5E3B]/70 bg-[#14110E]/95 p-6 shadow-2xl clip-scifi sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#5B4732]/60 pb-4">
          <div>
            <p className="font-mono-tab text-[10px] tracking-[0.26em] text-[#C8A25A] uppercase">
              Molimo · Save System
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-[0.18em] text-[#EFE3C8] uppercase sm:text-3xl">
              Select Save Slot
            </h2>
          </div>
          <SciFiButton
            size="sm"
            variant="ghost"
            soundOnClick="exit"
            showChevron={false}
            onClick={onBack}
          >
            Back
          </SciFiButton>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {slots.map((slot) => (
            <div
              key={slot.slotId}
              className={`group relative flex flex-col justify-between border p-5 transition-colors clip-chamfer-sm ${
                slot.isOccupied
                  ? 'border-[#C8A25A]/65 bg-[#1D1712]/90 hover:border-[#EFE3C8]'
                  : 'border-[#5B4732]/55 bg-[#120E0B]/85 hover:border-[#C8A25A]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tab text-[11px] font-semibold tracking-[0.2em] text-[#C8A25A] uppercase">
                    SLOT 0{slot.slotId}
                  </span>
                  {slot.isOccupied ? (
                    <span className="font-mono-tab text-[10px] tracking-[0.14em] text-[#E6D3A3] uppercase">
                      {slot.progressPercent}% · {slot.aurumBalance.toLocaleString('pt-PT')} AU
                    </span>
                  ) : (
                    <span className="font-mono-tab text-[10px] tracking-[0.14em] text-[#A69578]/70 uppercase">
                      EMPTY
                    </span>
                  )}
                </div>

                {slot.isOccupied ? (
                  <div className="mt-3">
                    <h3 className="font-display text-xl font-bold tracking-[0.12em] text-[#EFE3C8]">
                      {slot.playerName}
                    </h3>
                    <p className="mt-1 text-xs text-[#D8C7A4]">
                      {slot.currentLevelDisplayName}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#5B4732]/40 pt-3 font-mono-tab text-[11px] text-[#A69578]">
                      <span>Tempo: {formatPlaytime(slot.playtimeSeconds)}</span>
                      <span>{formatDate(slot.lastSavedIso)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 pb-2">
                    <p className="font-display text-base tracking-[0.1em] text-[#A69578]/80 uppercase">
                      Novo Juramento
                    </p>
                    <p className="mt-1 text-xs text-[#A69578]/60">
                      Espaço disponível para iniciar a travessia de Kim.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2.5">
                <SciFiButton
                  size="sm"
                  variant={slot.isOccupied ? 'primary' : 'normal'}
                  className="flex-1"
                  onClick={() => onSelectSlot(slot.slotId)}
                >
                  {slot.isOccupied ? 'CONTINUE' : 'NEW GAME'}
                </SciFiButton>
                {slot.isOccupied && (
                  <button
                    type="button"
                    onClick={() => setSlotToDelete(slot.slotId)}
                    title={`Apagar Slot 0${slot.slotId}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#8C2D2D]/75 bg-[#3D1515]/60 text-[#EFE3C8]/80 transition-colors hover:bg-[#8C2D2D] hover:text-[#EFE3C8] clip-chamfer-sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {slotToDelete !== null && (
        <ConfirmModal
          title="Apagar Save Slot?"
          message={`O progresso gravado no Slot 0${slotToDelete} será removido permanentemente desta sessão.`}
          confirmLabel="Apagar"
          cancelLabel="Cancelar"
          danger
          onConfirm={() => {
            onDeleteSlot(slotToDelete);
            setSlotToDelete(null);
          }}
          onCancel={() => setSlotToDelete(null)}
        />
      )}
    </div>
  );
};
