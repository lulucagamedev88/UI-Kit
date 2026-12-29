import React from 'react';
import { SciFiButton } from './SciFiButton';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0D0B09]/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-[#7A5E3B]/85 bg-[#14110E] p-7 text-center shadow-2xl clip-scifi">
        <h3 className="font-display text-lg font-bold tracking-[0.18em] text-[#EFE3C8] uppercase">
          {title}
        </h3>
        <img
          src="/Art/Panels/divider_gold_diamond.png"
          alt=""
          aria-hidden="true"
          className="mx-auto my-4 h-3 w-40 object-contain opacity-75"
        />
        <p className="text-sm leading-relaxed text-[#D8C7A4]">{message}</p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <SciFiButton
            size="sm"
            variant="ghost"
            align="center"
            soundOnClick="exit"
            onClick={onCancel}
            className="min-w-[110px]"
          >
            {cancelLabel}
          </SciFiButton>
          <SciFiButton
            size="sm"
            variant={danger ? 'danger' : 'primary'}
            align="center"
            onClick={onConfirm}
            className="min-w-[110px]"
          >
            {confirmLabel}
          </SciFiButton>
        </div>
      </div>
    </div>
  );
};
