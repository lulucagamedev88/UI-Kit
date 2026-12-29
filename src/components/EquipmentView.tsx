import React, { useMemo, useState } from 'react';
import {
  EQUIPMENT_SLOTS_ORDER,
  ITEMS_BY_ID,
  RARITY_ACCENT,
  RARITY_FRAME,
  RARITY_LABELS,
  SLOT_LABELS,
} from '../data/molimoData';
import { EquipmentSlotType, InventoryEntry } from '../types/molimo';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface EquipmentViewProps {
  equipped: Partial<Record<EquipmentSlotType, string>>;
  inventory: InventoryEntry[];
  onSwapEquipment: (itemId: string) => void;
}

export const EquipmentView: React.FC<EquipmentViewProps> = ({
  equipped,
  inventory,
  onSwapEquipment,
}) => {
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlotType>(
    EquipmentSlotType.ArmaPrincipal
  );

  const stats = useMemo(() => {
    let attack = 0;
    let defense = 0;
    let resonance = 0;
    let agilityMultiplier = 1;

    Object.values(equipped).forEach((itemId) => {
      if (!itemId) return;
      const item = ITEMS_BY_ID[itemId];
      if (!item) return;
      item.stats.forEach((s) => {
        if (s.numericAttackBonus) attack += s.numericAttackBonus;
        if (s.numericDefenseBonus) defense += s.numericDefenseBonus;
        if (s.numericResonanceBonus) resonance += s.numericResonanceBonus;
        if (s.numericSpeedMultiplier && s.numericSpeedMultiplier > 0) {
          agilityMultiplier *= s.numericSpeedMultiplier;
        }
      });
    });

    if (attack === 0 && equipped[EquipmentSlotType.ArmaPrincipal]) attack = 48;
    if (defense === 0 && equipped[EquipmentSlotType.Peitoral]) defense = 112;
    if (resonance === 0 && equipped[EquipmentSlotType.Anel]) resonance = 40;

    return {
      attack,
      defense,
      resonance,
      agilityPct: Math.round(agilityMultiplier * 100),
    };
  }, [equipped]);

  const currentItemId = equipped[selectedSlot];
  const currentItem = currentItemId ? ITEMS_BY_ID[currentItemId] : null;

  const alternatives = useMemo(() => {
    return inventory
      .map((entry) => ITEMS_BY_ID[entry.itemId])
      .filter(
        (item) =>
          item &&
          item.equipSlot === selectedSlot &&
          item.itemId !== currentItemId
      );
  }, [inventory, selectedSlot, currentItemId]);

  return (
    <div className="mx-auto grid h-full w-full max-w-6xl grid-cols-1 gap-4 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[1.1fr_380px]">
      {/* Left: 8-Slot Diagram + Aggregated Stats */}
      <div className="flex flex-col justify-between gap-4 border border-[#7A5E3B]/65 bg-[#14110E]/92 p-5 clip-scifi">
        <div>
          <div className="mb-4 flex items-center justify-between border-b border-[#5B4732]/50 pb-3">
            <div>
              <p className="font-mono-tab text-[10px] tracking-[0.22em] text-[#C8A25A] uppercase">
                Guardiã de Molimo
              </p>
              <h3 className="font-display text-lg font-bold tracking-[0.16em] text-[#EFE3C8] uppercase">
                8 Encaixes Reais
              </h3>
            </div>
            <img
              src="/Art/Ornaments/equip_guardian_halo.png"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 object-contain opacity-75"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {EQUIPMENT_SLOTS_ORDER.map((slotType) => {
              const itemId = equipped[slotType];
              const item = itemId ? ITEMS_BY_ID[itemId] : null;
              const isSelected = selectedSlot === slotType;
              return (
                <button
                  key={slotType}
                  type="button"
                  onClick={() => {
                    audioManager.playSelect();
                    setSelectedSlot(slotType);
                  }}
                  className={`relative flex aspect-square cursor-pointer flex-col items-center justify-between border bg-[#120E0B] p-2.5 text-center transition-all clip-chamfer-sm ${
                    isSelected
                      ? 'border-[#EFE3C8] bg-[#282119]/90 shadow-[0_0_16px_rgba(230,211,163,0.22)]'
                      : 'border-[#5B4732]/65 hover:border-[#C8A25A]'
                  }`}
                >
                  {item && (
                    <img
                      src={RARITY_FRAME[item.rarity]}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-55"
                    />
                  )}
                  <span className="relative z-10 font-mono-tab text-[9px] tracking-[0.14em] text-[#A69578] uppercase">
                    {SLOT_LABELS[slotType]}
                  </span>
                  {item ? (
                    <>
                      <img
                        src={item.icon}
                        alt={item.displayName}
                        className="relative z-10 h-12 w-12 object-contain"
                      />
                      <span className="relative z-10 line-clamp-1 font-display text-[9.5px] font-semibold text-[#EFE3C8]">
                        {item.displayName}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="relative z-10 h-8 w-8 border border-dashed border-[#5B4732]/60" />
                      <span className="relative z-10 font-mono-tab text-[9px] text-[#A69578]/50 uppercase">
                        Vazio
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Aggregated Stats Row */}
        <div className="grid grid-cols-2 gap-2.5 border-t border-[#5B4732]/50 pt-4 sm:grid-cols-4">
          {[
            ['Ataque', stats.attack],
            ['Defesa', stats.defense],
            ['Ressonância', stats.resonance],
            ['Agilidade', `${stats.agilityPct}%`],
          ].map(([label, val]) => (
            <div
              key={label as string}
              className="border border-[#5B4732]/55 bg-[#17130F] px-3 py-2.5 text-center clip-chamfer-sm"
            >
              <p className="font-mono-tab text-[9px] tracking-[0.16em] text-[#A69578] uppercase">
                {label}
              </p>
              <p className="mt-0.5 font-mono-tab text-lg font-semibold text-[#E6D3A3]">
                {val}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Slot Inspector + Alternatives */}
      <div className="flex flex-col justify-between border border-[#7A5E3B]/75 bg-[#17130F]/95 p-5 clip-scifi">
        <div>
          <span className="font-mono-tab text-[10px] tracking-[0.2em] text-[#C8A25A] uppercase">
            Encaixe · {SLOT_LABELS[selectedSlot]}
          </span>
          {currentItem ? (
            <div className="mt-3">
              <div className="flex items-start gap-3.5">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center border border-[#7A5E3B]/70 bg-[#0D0B09] clip-chamfer-sm">
                  <img
                    src={currentItem.icon}
                    alt={currentItem.displayName}
                    className="h-12 w-12 object-contain"
                  />
                </div>
                <div>
                  <span
                    className="font-mono-tab text-[10px] tracking-[0.16em] uppercase"
                    style={{ color: RARITY_ACCENT[currentItem.rarity] }}
                  >
                    {RARITY_LABELS[currentItem.rarity]}
                  </span>
                  <h4 className="font-display text-base font-bold text-[#EFE3C8]">
                    {currentItem.displayName}
                  </h4>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#D8C7A4]">
                {currentItem.description}
              </p>
              <div className="mt-3 space-y-1.5 border-t border-[#5B4732]/45 pt-3">
                {currentItem.stats.map((s) => (
                  <div key={s.label} className="flex justify-between text-xs">
                    <span className="text-[#A69578]">{s.label}</span>
                    <span className="font-mono-tab font-semibold text-[#EFE3C8]">
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-[#A69578]">
              Nenhum equipamento atribuído a este encaixe.
            </p>
          )}
        </div>

        {/* Alternatives from Bag */}
        <div className="mt-5 border-t border-[#5B4732]/55 pt-4">
          <p className="mb-2.5 font-mono-tab text-[10px] tracking-[0.18em] text-[#C8A25A] uppercase">
            Alternativas na Mochila
          </p>
          {alternatives.length === 0 ? (
            <p className="text-xs text-[#A69578]/70">
              Sem alternativas disponíveis para {SLOT_LABELS[selectedSlot]}.
            </p>
          ) : (
            <div className="space-y-2">
              {alternatives.map((alt) => {
                const firstCand = alt.stats[0];
                const firstCurr = currentItem?.stats[0];
                let deltaText = firstCand
                  ? `${firstCand.label}: ${firstCand.value}`
                  : '';
                if (
                  firstCand?.numericAttackBonus &&
                  firstCurr?.numericAttackBonus
                ) {
                  const d =
                    firstCand.numericAttackBonus - firstCurr.numericAttackBonus;
                  deltaText = `${firstCand.label}: ${firstCand.value} (${
                    d >= 0 ? '+' : ''
                  }${d})`;
                }
                return (
                  <div
                    key={alt.itemId}
                    className="flex items-center justify-between gap-2 border border-[#5B4732]/65 bg-[#120E0B] p-2.5 clip-chamfer-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={alt.icon}
                        alt={alt.displayName}
                        className="h-9 w-9 shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-xs font-semibold text-[#EFE3C8]">
                          {alt.displayName}
                        </p>
                        <p className="font-mono-tab text-[10px] text-[#A69578]">
                          {deltaText}
                        </p>
                      </div>
                    </div>
                    <SciFiButton
                      size="sm"
                      variant="primary"
                      showChevron={false}
                      onClick={() => onSwapEquipment(alt.itemId)}
                    >
                      Trocar
                    </SciFiButton>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
