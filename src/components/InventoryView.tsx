import React, { useMemo, useState } from 'react';
import {
  CATEGORY_LABELS,
  ITEMS_BY_ID,
  RARITY_ACCENT,
  RARITY_FRAME,
  RARITY_LABELS,
  SLOT_LABELS,
} from '../data/molimoData';
import { EquipmentSlotType, InventoryEntry, ItemCategory } from '../types/molimo';
import { audioManager } from '../utils/audioManager';
import { SciFiButton } from './SciFiButton';

interface InventoryViewProps {
  inventory: InventoryEntry[];
  onUseConsumable: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
}

const CATEGORIES: ItemCategory[] = [
  ItemCategory.Todos,
  ItemCategory.Armas,
  ItemCategory.Escudos,
  ItemCategory.Armaduras,
  ItemCategory.Reliquias,
  ItemCategory.Consumiveis,
];

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  onUseConsumable,
  onEquipItem,
}) => {
  const [category, setCategory] = useState<ItemCategory>(ItemCategory.Todos);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    inventory[0]?.itemId ?? null
  );

  const filtered = useMemo(() => {
    return inventory.filter((entry) => {
      const item = ITEMS_BY_ID[entry.itemId];
      if (!item) return false;
      if (category === ItemCategory.Todos) return true;
      return item.category === category;
    });
  }, [inventory, category]);

  const selectedEntry =
    filtered.find((e) => e.itemId === selectedItemId) ?? filtered[0] ?? null;
  const selectedItem = selectedEntry ? ITEMS_BY_ID[selectedEntry.itemId] : null;

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-4 p-4 sm:p-6">
      {/* Category Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5B4732]/60 pb-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                audioManager.playSelect();
                setCategory(cat);
              }}
              className={`cursor-pointer border px-3 py-1.5 font-display text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors clip-chamfer-sm ${
                category === cat
                  ? 'border-[#EFE3C8] bg-[#E6D3A3] text-[#110E0B]'
                  : 'border-[#5B4732]/60 bg-[#1D1712]/90 text-[#D8C7A4] hover:border-[#C8A25A]'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
        <span className="font-mono-tab text-[11px] text-[#A69578]">
          {filtered.length} {filtered.length === 1 ? 'item' : 'itens'}
        </span>
      </div>

      {/* Main Split: Grid + Inspector */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
        {/* Item Grid */}
        <div className="overflow-y-auto border border-[#7A5E3B]/60 bg-[#14110E]/92 p-4 clip-scifi">
          {filtered.length === 0 ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center text-[#A69578]">
              <p className="font-display text-sm tracking-[0.16em] uppercase">
                Nenhum item nesta categoria
              </p>
              <p className="mt-1 text-xs opacity-75">
                Visite a Loja para adquirir novos equipamentos ou relíquias.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((entry) => {
                const item = ITEMS_BY_ID[entry.itemId];
                if (!item) return null;
                const isSelected = selectedItem?.itemId === item.itemId;
                return (
                  <button
                    key={entry.itemId}
                    type="button"
                    onClick={() => {
                      audioManager.playSelect();
                      setSelectedItemId(item.itemId);
                    }}
                    className={`group relative flex aspect-square cursor-pointer flex-col items-center justify-between border bg-[#120E0B] p-3 text-center transition-all clip-chamfer-sm ${
                      isSelected
                        ? 'border-[#EFE3C8] bg-[#282119]/90 shadow-[0_0_16px_rgba(230,211,163,0.22)]'
                        : 'border-[#5B4732]/65 hover:border-[#C8A25A]'
                    }`}
                  >
                    <img
                      src={RARITY_FRAME[item.rarity]}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-55"
                    />
                    <span className="relative z-10 self-end font-mono-tab text-[10px] font-semibold text-[#E6D3A3]">
                      ×{entry.quantity}
                    </span>
                    <img
                      src={item.icon}
                      alt={item.displayName}
                      className="relative z-10 h-14 w-14 object-contain transition-transform duration-150 group-hover:scale-105"
                    />
                    <span className="relative z-10 line-clamp-1 font-display text-[10px] font-semibold tracking-[0.06em] text-[#EFE3C8]">
                      {item.displayName}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Item Inspector */}
        <div className="flex flex-col justify-between border border-[#7A5E3B]/75 bg-[#17130F]/95 p-5 clip-scifi">
          {selectedItem && selectedEntry ? (
            <>
              <div>
                <div className="flex items-start gap-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center border border-[#7A5E3B]/70 bg-[#0D0B09] clip-chamfer-sm">
                    <img
                      src={RARITY_FRAME[selectedItem.rarity]}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-fill opacity-65"
                    />
                    <img
                      src={selectedItem.icon}
                      alt={selectedItem.displayName}
                      className="relative z-10 h-14 w-14 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="font-mono-tab text-[10px] font-semibold tracking-[0.18em] uppercase"
                      style={{ color: RARITY_ACCENT[selectedItem.rarity] }}
                    >
                      {RARITY_LABELS[selectedItem.rarity]} ·{' '}
                      {CATEGORY_LABELS[selectedItem.category]}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold leading-tight tracking-[0.08em] text-[#EFE3C8]">
                      {selectedItem.displayName}
                    </h3>
                    <p className="mt-1 font-mono-tab text-[11px] text-[#A69578]">
                      Quantidade: {selectedEntry.quantity}
                    </p>
                  </div>
                </div>

                <img
                  src="/Art/Panels/divider_gold_diamond.png"
                  alt=""
                  aria-hidden="true"
                  className="my-4 h-3 w-full object-contain opacity-65"
                />

                <p className="text-xs leading-relaxed text-[#D8C7A4]">
                  {selectedItem.description}
                </p>

                <div className="mt-4 space-y-2 border-t border-[#5B4732]/50 pt-4">
                  {selectedItem.stats.map((stat) => (
                    <div
                      key={stat.label}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-[#A69578]">{stat.label}</span>
                      <span className="font-mono-tab font-semibold text-[#EFE3C8]">
                        {stat.value}
                      </span>
                    </div>
                  ))}
                  {selectedItem.equipSlot !== EquipmentSlotType.None && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#A69578]">Encaixe</span>
                      <span className="font-display text-[11px] text-[#E6D3A3]">
                        {SLOT_LABELS[selectedItem.equipSlot]}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2">
                {selectedItem.isConsumable && (
                  <SciFiButton
                    size="md"
                    variant="primary"
                    align="center"
                    onClick={() => onUseConsumable(selectedItem.itemId)}
                  >
                    USAR ({selectedEntry.quantity})
                  </SciFiButton>
                )}
                {selectedItem.equipSlot !== EquipmentSlotType.None && (
                  <SciFiButton
                    size="md"
                    variant="primary"
                    align="center"
                    onClick={() => onEquipItem(selectedItem.itemId)}
                  >
                    EQUIPAR
                  </SciFiButton>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#A69578]">
              Selecione um item para inspecionar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
